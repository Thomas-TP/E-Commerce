import { useState, useEffect } from 'react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { Tab } from '@headlessui/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export default function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        image: '',
        category_id: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [prodRes, catRes, orderRes, statsRes] = await Promise.all([
                api.get('/products'),
                api.get('/categories'),
                api.get('/admin/orders'),
                api.get('/admin/stats')
            ]);
            setProducts(prodRes.data.data);
            setCategories(catRes.data.data);
            setOrders(orderRes.data.data);
            setStats(statsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
            toast.error('Failed to load dashboard data');
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setNewProduct({ ...newProduct, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/products', newProduct);
            toast.success('Product created successfully');
            setNewProduct({ name: '', description: '', price: '', image: '', category_id: '' });
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to create product');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            toast.success('Product deleted');
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete product');
        }
    };

    const handleClearAll = async () => {
        if (!window.confirm('Are you sure you want to DELETE ALL PRODUCTS? This cannot be undone.')) return;
        try {
            await api.post('/products/clear');
            toast.success('All products deleted');
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('Failed to clear products');
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus });
            toast.success('Order status updated');
            fetchData();
        } catch (error) {
            console.error(error);
            toast.error('Failed to update status');
        }
    }

    if (loading) return <div>Loading...</div>;

    return (
        <div className="bg-white dark:bg-gray-900 min-h-screen py-10">
            <header className="bg-white dark:bg-gray-800 shadow mb-8">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Admin Dashboard</h1>
                </div>
            </header>
            <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Tab.Group>
                    <Tab.List className="flex space-x-1 rounded-xl bg-indigo-900/20 p-1">
                        {['Products', 'Orders', 'Analytics'].map((category) => (
                            <Tab
                                key={category}
                                className={({ selected }) =>
                                    classNames(
                                        'w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-indigo-700',
                                        'ring-white ring-opacity-60 ring-offset-2 ring-offset-indigo-400 focus:outline-none focus:ring-2',
                                        selected
                                            ? 'bg-white shadow'
                                            : 'text-indigo-100 hover:bg-white/[0.12] hover:text-white'
                                    )
                                }
                            >
                                {category}
                            </Tab>
                        ))}
                    </Tab.List>
                    <Tab.Panels className="mt-2">
                        {/* Products Panel */}
                        <Tab.Panel className={classNames('rounded-xl bg-white dark:bg-gray-800 p-3', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-indigo-400 focus:outline-none focus:ring-2')}>
                            <div className="mb-4 flex justify-end">
                                <button
                                    onClick={handleClearAll}
                                    className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                                >
                                    Delete All Products
                                </button>
                            </div>

                            {/* Add Product Form */}
                            <div className="mb-10 bg-gray-50 dark:bg-gray-700 p-6 rounded-lg shadow">
                                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Add New Product</h2>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                            <input type="text" name="name" value={newProduct.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-600 dark:border-gray-500 dark:text-white px-3 py-2" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price</label>
                                            <input type="number" name="price" value={newProduct.price} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-600 dark:border-gray-500 dark:text-white px-3 py-2" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                                            <select name="category_id" value={newProduct.category_id} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-600 dark:border-gray-500 dark:text-white px-3 py-2">
                                                <option value="">Select Category</option>
                                                {categories.map(cat => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Image URL</label>
                                            <input type="url" name="image" value={newProduct.image} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-600 dark:border-gray-500 dark:text-white px-3 py-2" />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                                            <textarea name="description" value={newProduct.description} onChange={handleChange} required rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-600 dark:border-gray-500 dark:text-white px-3 py-2" />
                                        </div>
                                    </div>
                                    <button type="submit" className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                                        Add Product
                                    </button>
                                </form>
                            </div>

                            {/* Product List */}
                            <div className="bg-white dark:bg-gray-700 shadow overflow-hidden sm:rounded-md">
                                <ul role="list" className="divide-y divide-gray-200 dark:divide-gray-600">
                                    {products.map((product) => (
                                        <li key={product.id}>
                                            <div className="flex items-center px-4 py-4 sm:px-6">
                                                <div className="min-w-0 flex-1 flex items-center">
                                                    <div className="flex-shrink-0">
                                                        <img className="h-12 w-12 rounded-full object-cover" src={product.image} alt="" />
                                                    </div>
                                                    <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-2 md:gap-4">
                                                        <div>
                                                            <p className="truncate text-sm font-medium text-indigo-600 dark:text-indigo-400">{product.name}</p>
                                                            <p className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-300">
                                                                <span className="truncate">{product.description.substring(0, 50)}...</span>
                                                            </p>
                                                        </div>
                                                        <div className="hidden md:block">
                                                            <div>
                                                                <p className="text-sm text-gray-900 dark:text-white">
                                                                    Price: ${product.price}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div>
                                                    <button
                                                        onClick={() => handleDelete(product.id)}
                                                        className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800 hover:bg-red-200"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Tab.Panel>

                        {/* Orders Panel */}
                        <Tab.Panel className={classNames('rounded-xl bg-white dark:bg-gray-800 p-3', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-indigo-400 focus:outline-none focus:ring-2')}>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-0">Order ID</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Customer</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Total</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Date</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Status</th>
                                            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-0">
                                                <span className="sr-only">Edit</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {orders.map((order) => (
                                            <tr key={order.id}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-0">#{order.id}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{order.user ? order.user.name : 'Guest'}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">${order.total_price}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">{new Date(order.created_at).toLocaleDateString()}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${order.status === 'paid' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                                                            order.status === 'shipped' ? 'bg-blue-50 text-blue-700 ring-blue-600/20' :
                                                                order.status === 'cancelled' ? 'bg-red-50 text-red-700 ring-red-600/20' :
                                                                    'bg-yellow-50 text-yellow-700 ring-yellow-600/20'
                                                        }`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-300">
                                                    <select
                                                        value={order.status}
                                                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                                        className="rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 dark:bg-gray-700 dark:text-white dark:ring-gray-600"
                                                    >
                                                        <option value="pending">Pending</option>
                                                        <option value="paid">Paid</option>
                                                        <option value="shipped">Shipped</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Tab.Panel>

                        {/* Analytics Panel */}
                        <Tab.Panel className={classNames('rounded-xl bg-white dark:bg-gray-800 p-3', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-indigo-400 focus:outline-none focus:ring-2')}>
                            {stats && (
                                <div>
                                    <dl className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
                                        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 dark:bg-gray-700">
                                            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-300">Total Orders</dt>
                                            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">{stats.total_orders}</dd>
                                        </div>
                                        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 dark:bg-gray-700">
                                            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-300">Total Sales</dt>
                                            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">${stats.total_sales}</dd>
                                        </div>
                                        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 dark:bg-gray-700">
                                            <dt className="truncate text-sm font-medium text-gray-500 dark:text-gray-300">Pending Orders</dt>
                                            <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">{stats.pending_orders}</dd>
                                        </div>
                                    </dl>

                                    <div className="bg-white dark:bg-gray-700 p-4 rounded-lg shadow">
                                        <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4">Sales Last 7 Days</h3>
                                        <div className="h-80 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={stats.daily_sales}>
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="date" />
                                                    <YAxis />
                                                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', color: '#fff' }} />
                                                    <Legend />
                                                    <Bar dataKey="total" fill="#4f46e5" name="Sales ($)" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Tab.Panel>
                    </Tab.Panels>
                </Tab.Group>
            </main>
        </div>
    );
}
