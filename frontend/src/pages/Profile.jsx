import { useState, useEffect } from 'react';
import api from '../lib/axios';

const currencyFormat = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

export default function Profile() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/orders')
            .then(res => {
                setOrders(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-900">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:pb-24">
                <div className="max-w-xl">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Order History</h1>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Check the status of your recent orders, manage returns, and download invoices.
                    </p>
                </div>

                <div className="mt-16">
                    <h2 className="sr-only">Recent orders</h2>

                    {orders.length === 0 ? (
                        <p className="text-gray-500 dark:text-gray-400">You haven't placed any orders yet.</p>
                    ) : (
                        <div className="space-y-20">
                            {orders.map((order) => (
                                <div key={order.id}>
                                    <h3 className="sr-only">
                                        Order placed on <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString()}</time>
                                    </h3>

                                    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 px-4 py-6 sm:px-6 lg:px-8">
                                        <dl className="flex flex-wrap gap-x-6 text-sm flex-auto justify-between gap-y-4 border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
                                            <div>
                                                <dt className="text-gray-500 dark:text-gray-400">Order number</dt>
                                                <dd className="font-medium text-gray-900 dark:text-white">#{order.id}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-gray-500 dark:text-gray-400">Date placed</dt>
                                                <dd className="font-medium text-gray-900 dark:text-white">
                                                    <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString()}</time>
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-gray-500 dark:text-gray-400">Total amount</dt>
                                                <dd className="font-medium text-gray-900 dark:text-white">{currencyFormat.format(order.total_price)}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-gray-500 dark:text-gray-400">Status</dt>
                                                <dd className="font-medium text-indigo-600 dark:text-indigo-400 capitalize">{order.status}</dd>
                                            </div>
                                        </dl>

                                        <table className="mt-4 w-full text-gray-500 dark:text-gray-400 sm:mt-6">
                                            <caption className="sr-only">Products</caption>
                                            <thead className="sr-only text-left text-sm text-gray-500 dark:text-gray-400 sm:not-sr-only">
                                                <tr>
                                                    <th scope="col" className="py-3 pr-8 font-normal">Product</th>
                                                    <th scope="col" className="py-3 pr-8 font-normal w-32">Price</th>
                                                    <th scope="col" className="py-3 pr-8 font-normal w-32">Quantity</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 border-b border-gray-200 dark:border-gray-700 text-sm sm:border-t">
                                                {order.items.map((item) => (
                                                    <tr key={item.id}>
                                                        <td className="py-6 pr-8">
                                                            <div className="flex items-center">
                                                                <img
                                                                    src={item.product.image}
                                                                    alt={item.product.name}
                                                                    className="mr-6 h-16 w-16 rounded object-cover object-center"
                                                                />
                                                                <div>
                                                                    <div className="font-medium text-gray-900 dark:text-white">{item.product.name}</div>
                                                                    <div className="mt-1 sm:hidden">{currencyFormat.format(item.price)}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="hidden py-6 pr-8 sm:table-cell">{currencyFormat.format(item.price)}</td>
                                                        <td className="hidden py-6 pr-8 sm:table-cell">{item.quantity}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
