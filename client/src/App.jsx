import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFish } from "./utils";

export function FishCard({ fish, onAdd, onDelete }) {
    return (
        <li className="rounded p-4 shadow">
            <h3>{fish.name}</h3>
            <p>{formatPrice(fish.price)}</p>
            <span>{fish.status}</span>
            {!fish.inStock && <span>Sold out</span>}
            <div>
                <button onClick={() => onAdd(fish)} disabled={!fish.inStock}>
                    Add to basket
                </button>
                <button aria-label={"Delete " + fish.name} onClick={() => onDelete(fish)}>
                    🗑
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fish, setFish] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFish();
                setFish(data);
            } catch {
                setError("Could not load fish");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        if (!item.inStock) return;
        setBasket((current) => {
            const line = current.find((entry) => entry.fish._id === item._id);
            if (line) {
                return current.map((entry) =>
                    entry.fish._id === item._id ? { ...entry, kilos: entry.kilos + 1 } : entry
                );
            }
            return [...current, { fish: item, kilos: 1 }];
        });
    }

    async function addFish(event) {
        event.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) return;
        const created = await api.addFish({ name: trimmedName, price: Number(price) });
        setFish((current) => [created, ...current]);
        setName("");
        setPrice("");
    }

    async function deleteFish(item) {
        await api.removeFish(item._id);
        setFish((current) => current.filter((entry) => entry._id !== item._id));
        setBasket((current) => current.filter((entry) => entry.fish._id !== item._id));
    }

    const visible = filterFish(fish, search);

    return (
        <div>
            <h1>Volta Fish Market</h1>

            <form onSubmit={addFish}>
                <label htmlFor="fish-name">Fish name</label>
                <input id="fish-name" value={name} onChange={(e) => setName(e.target.value)} />
                <label htmlFor="fish-price">Price</label>
                <input id="fish-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                <button type="submit">Add fish</button>
            </form>

            <div>
                <label htmlFor="search">Search fish</label>
                <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {error && <div role="alert">{error}</div>}
            {loading && <p>Loading...</p>}
            {!loading && !error && visible.length === 0 && <p>No fish match your search.</p>}

            <ul id="fish" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visible.map((item) => (
                    <FishCard key={item._id} fish={item} onAdd={addToBasket} onDelete={deleteFish} />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>
                {basket.length === 0 ? (
                    <p>Your basket is empty.</p>
                ) : (
                    <ul>
                        {basket.map((line) => (
                            <li key={line.fish._id}>{line.fish.name} x {line.kilos} kg</li>
                        ))}
                    </ul>
                )}
                <p>Total: {formatPrice(basketTotal(basket))}</p>
                <button onClick={() => setBasket([])}>Clear basket</button>
            </section>
        </div>
    );
}
