import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Product, CartItem } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "@/components/Header";
import { addToCart, getCart } from "@/lib/cart";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ShoppingCart, Zap } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchProduct();
    updateCartCount();
  }, [id]);

  const fetchProduct = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/products/${id}`);

      if (!response.ok) {
        throw new Error("Product not found");
      }

      const data = await response.json();
      if (data && data.name) {
        setProduct(data);
      } else {
        throw new Error("Invalid product data");
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
      toast({
        title: "Error",
        description: "Failed to load product. Make sure MongoDB is connected.",
        variant: "destructive",
      });
      setTimeout(() => navigate("/"), 2000);
    } finally {
      setLoading(false);
    }
  };

  const updateCartCount = () => {
    const cart = getCart();
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  };

  const handleQuantityChange = (value: string) => {
    const num = parseInt(value) || 1;
    if (product) {
      setQuantity(Math.min(Math.max(1, num), product.stock));
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    const cartItem: CartItem = {
      productId: product._id,
      productName: product.name,
      price: product.price,
      quantity,
      stock: product.stock,
      imageUrl: product.imageUrl,
    };

    addToCart(cartItem);
    updateCartCount();
    toast({
      title: "Success",
      description: `${product.name} added to cart`,
    });
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!product) return;

    const cartItem: CartItem = {
      productId: product._id,
      productName: product.name,
      price: product.price,
      quantity,
      stock: product.stock,
      imageUrl: product.imageUrl,
    };

    addToCart(cartItem);
    updateCartCount();
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header cartCount={cartCount} />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center h-96">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header cartCount={cartCount} />
        <div className="container mx-auto px-4 py-8 flex items-center justify-center h-96">
          <p className="text-gray-600">Product not found</p>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header cartCount={cartCount} />

      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Product Image */}
            <div className="flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover max-h-96"
              />
            </div>

            {/* Product Details */}
            <div className="flex flex-col justify-start">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              <p className="text-gray-600 mb-6 text-lg">
                {product.description}
              </p>

              <div className="mb-6">
                <span className="text-4xl font-bold text-blue-600">
                  ${product.price.toFixed(2)}
                </span>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className={`text-sm font-semibold ${
                  isOutOfStock ? "text-red-600" : "text-green-600"
                }`}>
                  {isOutOfStock ? "Out of Stock" : `${product.stock} in Stock`}
                </p>
              </div>

              {!isOutOfStock && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={(e) => handleQuantityChange(e.target.value)}
                      className="w-20"
                    />
                    <span className="text-sm text-gray-500">
                      (Max: {product.stock})
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  size="lg"
                  className="w-full md:w-auto"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {isOutOfStock ? "Unavailable" : "Add to Cart"}
                </Button>

                <Button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  size="lg"
                  className="w-full md:w-auto"
                  variant="outline"
                >
                  <Zap className="w-5 h-5 mr-2" />
                  {isOutOfStock ? "Unavailable" : "Buy Now"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
