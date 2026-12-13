import { notFound } from 'next/navigation';

// Any path that matches no page inside a locale lands here, so the visitor
// sees the branded, translated 404 (with the site header, footer and a way
// back) instead of the bare global fallback.
export default function CatchAllNotFound() {
  notFound();
}
