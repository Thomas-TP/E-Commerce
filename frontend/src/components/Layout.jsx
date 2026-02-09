import Navbar from './Navbar';
import Cart from './Cart';
import { Toaster } from 'react-hot-toast';

export default function Layout({ children }) {
    return (
        <div className="bg-white dark:bg-gray-900 min-h-screen flex flex-col font-sans text-gray-900 dark:text-gray-100 antialiased selection:bg-indigo-500 selection:text-white">
            <Navbar />
            <Cart />
            <Toaster position="bottom-right" />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
            <footer className="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 py-12">
                <div className="container mx-auto px-4 text-center text-gray-500 dark:text-gray-400">
                    &copy; {new Date().getFullYear()} MyShop. All rights reserved.
                </div>
            </footer>
        </div>
    );
}
