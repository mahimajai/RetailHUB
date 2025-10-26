import { Product } from "@shared/api";
import { Button } from "./ui/button";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.stock === 0;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <Link to={`/product/${product._id}`}>
        <div className="aspect-square overflow-hidden bg-gray-200">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform"
          />
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/product/${product._id}`} className="hover:text-blue-600">
          <h3 className="font-semibold text-gray-800 line-clamp-2 mb-2">
            {product.name}
          </h3>
        </Link>

        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-bold text-blue-600">
            ${product.price.toFixed(2)}
          </span>
          <span className={`text-sm ${isOutOfStock ? "text-red-600" : "text-green-600"}`}>
            {isOutOfStock ? "Out of stock" : `${product.stock} in stock`}
          </span>
        </div>

        <Button
          onClick={() => onAddToCart(product)}
          disabled={isOutOfStock}
          className="w-full"
          variant={isOutOfStock ? "secondary" : "default"}
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          {isOutOfStock ? "Unavailable" : "Add to Cart"}
        </Button>
      </div>
    </div>
  );
}
