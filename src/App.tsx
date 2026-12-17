import { useEffect, useState } from 'react'

import './App.css'

type Product = {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
}

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartCount, setCartCount] = useState(() => {
    const savedCount = Number(localStorage.getItem('cartCount'))
    return Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0
  })

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => window.clearTimeout(timeoutId)
  }, [search])

  useEffect(() => {
    localStorage.setItem('cartCount', String(cartCount))
  }, [cartCount])

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        const response = await fetch('https://fakestoreapi.com/products', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        setProducts(await response.json())
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [])

  const query = debouncedSearch.trim().toLowerCase()
  const visibleProducts = query
    ? products.filter((product) =>
        `${product.title} ${product.category}`
          .toLowerCase()
          .includes(query),
      )
    : products

  return (
    <main className="store">
      <header className="store-header">
        <h1>Store</h1>
        <p>Cart: {cartCount}</p>
      </header>

      <label className="search">
        <span>Search products</span>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Title or category"
        />
      </label>
      {loading && <p>Loading products...</p>}
      {error && <p role="alert">Could not load products: {error}</p>}
      {!loading && !error && products.length === 0 && (
        <div className="empty-state">
          <h2>No products available</h2>
          <p>The store could not find any products to show right now.</p>
        </div>
      )}
      {!loading && !error && products.length > 0 && visibleProducts.length === 0 && (
        <div className="empty-state">
          <h2>No results found</h2>
          <p>No products match "{debouncedSearch}". Try another title or category.</p>
          <button type="button" onClick={() => setSearch('')}>
            Clear search
          </button>
        </div>
      )}

      <div className="products">
        {visibleProducts.map((product) => (
          <article className="product" key={product.id}>
            <img src={product.image} alt={product.title} />
            <h2>{product.title}</h2>
            <p className="category">{product.category}</p>
            <p className="price">${product.price.toFixed(2)}</p>
            <button
              type="button"
              onClick={() => setCartCount((currentCount) => currentCount + 1)}
            >
              Add to cart
            </button>

          </article>
        ))}
      </div>
    </main>
  )
}

export default App
