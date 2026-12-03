
import { useEffect, useState } from "react";
import Handlebars from "handlebars";
import "./ProductCard.css";

// Register custom Handlebars helper
Handlebars.registerHelper("formatCurrency", function (value) {
  const num = Number(value);

  if (Number.isNaN(num)) return "$0.00";

  return "$" + num.toFixed(2);
});

// Create Handlebars template
const source = `
  <div class="product-card">
    <img class="product-image" src="{{thumbnail}}" alt="{{title}}" />

    <h2 class="product-title">{{title}}</h2>

    <p class="product-price">
      {{formatCurrency price}}
    </p>

    <p class="product-discount">
      {{discountPercentage}}% off
    </p>

    <div class="product-tags">
      {{#each tags}}
        <span class="tag{{#if @first}} tag-first{{/if}}">
          {{this}}
        </span>
      {{/each}}
    </div>
  </div>
`;

const template = Handlebars.compile(source);

export default function ProductCard() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchProduct() {
      try {
        const res = await fetch(
            "https://dummyjson.com/products/1"
        );

        if (!res.ok) {
          throw new Error(`Request failed: ${res.status}`);
        }

        const data = await res.json();

        if (!cancelled) {
          setProduct(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle loading state
  if (loading) return <p>Loading product...</p>;

  // Handle errors
  if (error) return <p>Error: {error}</p>;

  // Handle missing product
  if (!product) return <p>No product found.</p>;

  // Generate HTML after product data is available
  const html = template({
    title: product.title,
    thumbnail: product.thumbnail,
    price: product.price,
    discountPercentage: product.discountPercentage,
    tags: product.tags,
  });

  return (
      <div dangerouslySetInnerHTML={{ __html: html }} />
  );
}
