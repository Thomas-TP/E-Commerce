import { useState, useEffect, useRef } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '../contexts/CartContext';
import api from '../lib/axios';

// IMPORTANT: Move this outside to avoid re-initializing Stripe
const stripePromise = loadStripe('pk_test_51SypEhQyNl73BAoS7ttAnlFiUnc4HPHfRzuHwCa0Nw3VKGqQYL78SuVAiq3vVfljnCXIvZTfvgKm6GWNfelHHFLx00hNOemRhL');

function CheckoutForm({ onSuccess }) {
    const stripe = useStripe();
    const elements = useElements();
    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements) return;

        setIsLoading(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/checkout`,
            },
            redirect: "if_required",
        });

        if (error) {
            setMessage(error.message);
        } else if (paymentIntent && paymentIntent.status === "succeeded") {
            setMessage("Payment Succeeded!");
            onSuccess();
        } else {
            setMessage("Unexpected state.");
        }

        setIsLoading(false);
    };

    return (
        <form id="payment-form" onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement id="payment-element" />
            <button
                disabled={isLoading || !stripe || !elements}
                id="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
                <span id="button-text">
                    {isLoading ? <div className="spinner" id="spinner">Processing...</div> : "Pay now"}
                </span>
            </button>
            {message && <div id="payment-message" className="text-red-500 text-sm text-center">{message}</div>}
        </form>
    );
}

export default function Checkout() {
    const { cart, total, clearCart } = useCart();
    const [clientSecret, setClientSecret] = useState('');
    const [orderId, setOrderId] = useState(null);
    const [isConfirmed, setIsConfirmed] = useState(false);

    const [error, setError] = useState(null);
    const initialized = useRef(false);

    useEffect(() => {
        // Create PaymentIntent as soon as the page loads if not already done
        if (!initialized.current && cart.length > 0 && !clientSecret && !isConfirmed && !error) {
            initialized.current = true;
            api.post('/checkout', {
                items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
            })
                .then((res) => {
                    setClientSecret(res.data.clientSecret);
                    setOrderId(res.data.orderId);
                })
                .catch(err => {
                    console.error("Checkout Error", err);
                    setError(err.response?.data?.message || err.message || "Failed to initialize checkout.");
                    initialized.current = false; // Allow retry if failed
                });
        }
    }, [cart, isConfirmed, clientSecret, error]);

    if (error) {
        return (
            <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-red-600">Checkout Error</h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {error}
                    </p>
                    <button
                        onClick={() => { setError(null); }}
                        className="mt-6 inline-block text-indigo-600 hover:text-indigo-500"
                    >
                        Try Again
                    </button>
                    <br />
                    <a href="/" className="mt-2 inline-block text-gray-500 hover:text-gray-400">Back to Home</a>
                </div>
            </div>
        );
    }

    const handleSuccess = () => {
        setIsConfirmed(true);
        clearCart();
    };

    // If order is confirmed show success message
    if (isConfirmed) {
        return (
            <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-green-600">Order Confirmed!</h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Thank you for your purchase. Your order #{orderId} has been received.
                    </p>
                    <a href="/" className="mt-6 inline-block text-indigo-600 hover:text-indigo-500">Continue Shopping</a>
                </div>
            </div>
        );
    }

    // If cart empty and not confirmed, redirect or show empty
    if (cart.length === 0 && !isConfirmed) {
        return (
            <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Your cart is empty</h2>
                    <a href="/" className="mt-6 inline-block text-indigo-600 hover:text-indigo-500">Go add some products!</a>
                </div>
            </div>
        );
    }

    const options = {
        clientSecret,
        appearance: {
            theme: 'stripe',
        },
    };

    return (
        <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Checkout</h2>
                <div className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                    Total to pay: <span className="font-medium text-gray-900 dark:text-white">${total.toFixed(2)}</span>
                </div>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    {clientSecret ? (
                        <Elements options={options} stripe={stripePromise}>
                            <CheckoutForm onSuccess={handleSuccess} />
                        </Elements>
                    ) : (
                        <div className="flex justify-center p-4">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
