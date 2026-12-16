// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options = {}) {
        const response = await fetch(baseUrl + path, options);

        if (!response.ok) {
            let message = "Request failed";
            try {
                const data = await response.json();
                if (data && data.error) message = data.error;
            } catch {
                // no JSON body
            }
            throw new Error(message);
        }

        try {
            return await response.json();
        } catch {
            return null;
        }
    }

    return {
        getFish: () => request("/api/fish"),
        addFish: (data) =>
            request("/api/fish", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }),
        removeFish: (id) => request("/api/fish/" + id, { method: "DELETE" }),
    };
}
