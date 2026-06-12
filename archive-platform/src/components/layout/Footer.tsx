// src/components/layout/Footer.tsx
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-grey-100 py-6 mt-auto">
      <div className="swiss-container flex items-center justify-between">
        <span className="label-caps text-grey-300">Archive — Digital Collection</span>
        <span className="label-caps text-grey-300">{year}</span>
      </div>
    </footer>
  );
}
