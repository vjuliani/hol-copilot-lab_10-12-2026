import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CartPage from './CartPage';
import { CartContext, type CartItem } from '../context/CartContext';

vi.mock('./Header', () => ({
    default: () => <header>Mock header</header>
}));

vi.mock('./Footer', () => ({
    default: () => <footer>Mock footer</footer>
}));

vi.mock('./CheckoutModal', () => ({
    default: ({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) => (
        <div role="dialog" aria-label="Checkout confirmation">
            <button onClick={onConfirm}>Continue Checkout</button>
            <button onClick={onCancel}>Return to cart</button>
        </div>
    )
}));

const createCartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
    id: 'product-1',
    name: 'Test Product',
    price: 29.99,
    quantity: 2,
    image: 'test-product.jpg',
    reviews: [],
    inStock: true,
    ...overrides
});

const renderWithCartContext = (cartItems: CartItem[] = []) => {
    const clearCart = vi.fn();

    render(
        <CartContext.Provider value={{ cartItems, addToCart: vi.fn(), clearCart }}>
            <CartPage />
        </CartContext.Provider>
    );

    return { clearCart };
};

const CartPageWithMutableCart = ({ initialItems }: { initialItems: CartItem[] }) => {
    const [cartItems, setCartItems] = useState(initialItems);

    return (
        <CartContext.Provider value={{ cartItems, addToCart: vi.fn(), clearCart: () => setCartItems([]) }}>
            <CartPage />
            <button onClick={() => setCartItems([createCartItem({
                id: 'updated-product',
                name: 'Updated Product',
                price: 0.5,
                quantity: 3,
                image: undefined
            })])}>
                Replace cart contents
            </button>
            <output aria-label="Cart item count">{cartItems.length}</output>
        </CartContext.Provider>
    );
};

describe('CartPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows an empty-cart message and no checkout action when the cart is empty', () => {
        const { clearCart } = renderWithCartContext();

        expect(screen.getByRole('heading', { name: 'Your Cart' })).toBeInTheDocument();
        expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Checkout' })).not.toBeInTheDocument();
        expect(screen.queryByRole('dialog', { name: 'Checkout confirmation' })).not.toBeInTheDocument();
        expect(clearCart).not.toHaveBeenCalled();
        expect(screen.getByRole('banner')).toBeInTheDocument();
        expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    });

    it('shows each cart item with its formatted price, quantity, and image', () => {
        renderWithCartContext([
            createCartItem(),
            createCartItem({
                id: 'product-2',
                name: 'Second Product',
                price: 0,
                quantity: 1,
                image: 'second-product.jpg'
            })
        ]);

        expect(screen.getByRole('heading', { name: 'Your Cart' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
        expect(screen.getByText('Price: $29.99')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
            'src',
            'products/productImages/test-product.jpg'
        );
        expect(screen.getByRole('heading', { name: 'Second Product' })).toBeInTheDocument();
        expect(screen.getByText('Price: $0.00')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 1')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Second Product' })).toHaveAttribute(
            'src',
            'products/productImages/second-product.jpg'
        );
        expect(screen.queryByText('Your cart is empty.')).not.toBeInTheDocument();
    });

    it('shows an accessible text placeholder when a cart item has no image', () => {
        renderWithCartContext([createCartItem({ image: undefined })]);

        expect(screen.getByRole('img', { name: 'Test Product image unavailable' })).toHaveTextContent(
            'Image unavailable'
        );
    });

    it('opens and cancels checkout without clearing the cart, and can reopen it', async () => {
        const user = userEvent.setup();
        const { clearCart } = renderWithCartContext([createCartItem()]);

        await user.click(screen.getByRole('button', { name: 'Checkout' }));
        expect(screen.getByRole('dialog', { name: 'Checkout confirmation' })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Return to cart' }));
        expect(screen.queryByRole('dialog', { name: 'Checkout confirmation' })).not.toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
        expect(clearCart).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: 'Checkout' }));
        expect(screen.getByRole('dialog', { name: 'Checkout confirmation' })).toBeInTheDocument();
    });

    it('clears the cart and displays the processed order after checkout confirmation', async () => {
        const user = userEvent.setup();
        const item = createCartItem();
        const { clearCart } = renderWithCartContext([item]);

        await user.click(screen.getByRole('button', { name: 'Checkout' }));
        await user.click(screen.getByRole('button', { name: 'Continue Checkout' }));

        expect(clearCart).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('heading', { name: 'Your order has been processed!' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
        expect(screen.getByText('Price: $29.99')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
        expect(screen.queryByRole('dialog', { name: 'Checkout confirmation' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Checkout' })).not.toBeInTheDocument();
        expect(screen.queryByText('Your cart is empty.')).not.toBeInTheDocument();
    });

    it('processes the latest cart contents if they change while checkout is open', async () => {
        const user = userEvent.setup();

        render(
            <CartPageWithMutableCart initialItems={[createCartItem()]} />
        );

        await user.click(screen.getByRole('button', { name: 'Checkout' }));
        await user.click(screen.getByRole('button', { name: 'Replace cart contents' }));
        await user.click(screen.getByRole('button', { name: 'Continue Checkout' }));

        expect(screen.getByRole('heading', { name: 'Your order has been processed!' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Updated Product' })).toBeInTheDocument();
        expect(screen.getByText('Price: $0.50')).toBeInTheDocument();
        expect(screen.getByText('Quantity: 3')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'Updated Product image unavailable' })).toHaveTextContent(
            'Image unavailable'
        );
        expect(screen.queryByRole('heading', { name: 'Test Product' })).not.toBeInTheDocument();
        expect(screen.getByLabelText('Cart item count')).toHaveTextContent('0');
    });

    it('throws a clear error when rendered without a CartContext provider', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

        expect(() => render(<CartPage />)).toThrow('CartContext must be used within a CartProvider');

        consoleError.mockRestore();
    });
});
