import express from "express";
import cors from "cors";

// The Express app. The Fish model is passed in, so the tests can give it a fake one.
export function createApp(Fish, { clientUrl } = {}) {
    const app = express();

    app.use(cors({ origin: clientUrl }));
    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    app.get("/api/fish", async (req, res, next) => {
        try {
            const filter = {};
            if (req.query.status) filter.status = req.query.status;
            if (req.query.inStock !== undefined) filter.inStock = req.query.inStock === "true";
            const fish = await Fish.find(filter);
            fish.sort((a, b) => (a.createdAt > b.createdAt ? -1 : b.createdAt > a.createdAt ? 1 : 0));
            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    app.get("/api/fish/:id", async (req, res, next) => {
        try {
            const fish = await Fish.findById(req.params.id);
            if (!fish) return res.status(404).json({ error: "Fish not found" });
            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    app.post("/api/fish", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body || {};
            const fish = await Fish.create({ name, price, status, inStock });
            res.status(201).json(fish);
        } catch (error) {
            next(error);
        }
    });

    app.patch("/api/fish/:id/stock", async (req, res, next) => {
        try {
            const fish = await Fish.findByIdAndUpdate(
                req.params.id,
                { inStock: req.body.inStock },
                { new: true }
            );
            if (!fish) return res.status(404).json({ error: "Fish not found" });
            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    app.delete("/api/fish/:id", async (req, res, next) => {
        try {
            const fish = await Fish.findByIdAndDelete(req.params.id);
            if (!fish) return res.status(404).json({ error: "Fish not found" });
            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    app.use((req, res) => {
        res.status(404).json({ error: "Route not found" });
    });

    app.use((error, req, res, next) => {
        if (error instanceof SyntaxError && "body" in error) {
            return res.status(400).json({ error: "Invalid JSON" });
        }
        if (error.name === "CastError") {
            return res.status(400).json({ error: "Invalid id" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: "Server error" });
    });

    return app;
}
