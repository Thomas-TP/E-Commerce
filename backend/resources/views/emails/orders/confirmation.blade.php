<x-mail::message>
# Order Confirmation

Thank you for your order, **{{ $order->user ? $order->user->name : 'Guest' }}**!

Your order **#{{ $order->id }}** has been received and is being processed.

<x-mail::table>
| Product | Quantity | Price |
| :--- | :---: | :---: |
@foreach($order->items as $item)
| {{ $item->product ? $item->product->name : 'Unknown Product' }} | {{ $item->quantity }} | ${{ number_format($item->price, 2) }} |
@endforeach
</x-mail::table>

**Total: ${{ number_format($order->total_price, 2) }}**

<x-mail::button :url="config('app.frontend_url') . '/profile'">
View Order
</x-mail::button>

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
