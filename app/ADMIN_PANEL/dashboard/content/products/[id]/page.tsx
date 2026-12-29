
"use client";

import { useParams } from "next/navigation";

import ProductForm from "../ProductForm";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();

  const productId = params.id;

  return (
    <ProductForm
      key={productId}
      productId={productId}
    />
  );
}
