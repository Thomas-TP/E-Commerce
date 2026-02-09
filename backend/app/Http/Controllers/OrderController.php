<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Stripe\Stripe;
use Stripe\PaymentIntent;
use App\Models\Order;
use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    public function checkout(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $items = $request->items;
        $total = 0;
        $orderItemsData = [];

        // Calculate total server-side to prevent tampering
        foreach ($items as $item) {
            $product = Product::find($item['id']);
            $total += $product->price * $item['quantity'];
            $orderItemsData[] = [
                'product_id' => $product->id,
                'price' => $product->price,
                'quantity' => $item['quantity'],
            ];
        }

        try {
            Stripe::setApiKey(env('STRIPE_SECRET'));

            // Create a PaymentIntent with the order amount and currency
            $paymentIntent = PaymentIntent::create([
                'amount' => (int) ($total * 100), // Stripe expects amounts in cents
                'currency' => 'eur',
                'automatic_payment_methods' => [
                    'enabled' => true,
                ],
                // 'metadata' => ['integration_check' => 'accept_a_payment'], // Optional metadata
            ]);

            // Ideally, you would create a pending order here or after payment confirmation.
            // For simplicity, we can return the clientSecret and handle order creation after payment or here (if we want to track pending orders).

             // Let's create a Pending Order here for tracking
             $order = DB::transaction(function () use ($total, $paymentIntent, $request, $orderItemsData) {
                // Get authenticated user ID if exists, otherwise keep it null (or handle guest)
                $user = $request->user('sanctum');
                $userId = $user ? $user->id : null;
                
                $order = Order::create([
                    'user_id' => $userId,
                    'status' => 'pending',
                    'total_price' => $total,
                    'stripe_payment_intent_id' => $paymentIntent->id,
                ]);

                foreach ($orderItemsData as $itemData) {
                    $order->items()->create($itemData);
                }

                return $order;
             });

             // Send confirmation email
             if ($order->user) {
                 \Illuminate\Support\Facades\Mail::to($order->user)->send(new \App\Mail\OrderConfirmation($order));
             }

            return response()->json([
                'clientSecret' => $paymentIntent->client_secret,
                'orderId' => $order->id,
            ]);

        } catch (\Exception $e) {
            Log::error('Stripe Checkout Error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    public function index(Request $request)
    {
        return $request->user()->orders()->with('items.product')->latest()->get();
    }

    public function adminIndex()
    {
        return Order::with(['user', 'items.product'])->latest()->paginate(20);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,paid,shipped,cancelled',
        ]);

        $order->update(['status' => $validated['status']]);

        return response()->json($order);
    }

    public function stats()
    {
        $today = \Illuminate\Support\Carbon::today();
        $last7Days = \Illuminate\Support\Carbon::today()->subDays(6);

        $totalSales = Order::where('status', '!=', 'cancelled')->sum('total_price');
        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', 'pending')->count();

        $dailySales = Order::selectRaw('DATE(created_at) as date, SUM(total_price) as total')
            ->where('created_at', '>=', $last7Days)
            ->where('status', '!=', 'cancelled')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json([
            'total_sales' => $totalSales,
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'daily_sales' => $dailySales,
        ]);
    }
}
