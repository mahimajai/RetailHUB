import { CartItem } from "@shared/api";

const CART_KEY = "retailhub-cart";

export function getCart(): CartItem[] {
  try {
    const cart = localStorage.getItem(CART_KEY);
    return cart ? JSON.parse(cart) : [];
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  const existingItem = cart.find((i) => i.productId === item.productId);

  if (existingItem) {
    existingItem.quantity = Math.min(
      existingItem.quantity + item.quantity,
      item.stock
    );
  } else {
    cart.push(item);
  }

  saveCart(cart);
}

export function updateCartItem(productId: string, quantity: number) {
  const cart = getCart();
  const item = cart.find((i) => i.productId === productId);

  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = Math.min(quantity, item.stock);
      saveCart(cart);
    }
  }
}

export function removeFromCart(productId: string) {
  const cart = getCart().filter((i) => i.productId !== productId);
  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

export function getCartTotals(cart: CartItem[], taxRate: number = 0.1) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2)),
  };
}
