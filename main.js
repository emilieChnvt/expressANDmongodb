const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = 3000;

// Config Pug
app.set('view engine', 'pug');
app.set('views', './templates');

// Pour récupérer les données du formulaire
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// URL Mongo depuis Docker ou localhost
const uri = process.env.MONGO_URL || "mongodb://admin:pass@mongo:27017/project";
const client = new MongoClient(uri, {
    serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
});

async function startServer() {
    try {
        // Connexion à MongoDB
        await client.connect();
        const db = client.db("project"); // <-- changer ici
        console.log("✅ Connecté à MongoDB !");

        // Page d'accueil avec le formulaire
        app.get('/', (req, res) => {
            res.render('index'); // index.pug contient le formulaire
        });

        // Route POST pour ajouter un utilisateur
        app.post('/add-user', async (req, res) => {
            try {
                const usersCollection = db.collection("users");
                const value = { name: req.body.name };
                const result = await usersCollection.insertOne(value);
                console.log(`Utilisateur inséré avec _id: ${result.insertedId}`);
                res.render('create'); // create.pug pour confirmation
            } catch (err) {
                console.error("Erreur lors de l'ajout de l'utilisateur :", err);
                res.status(500).send("Erreur lors de l'ajout de l'utilisateur");
            }
        });

        // Démarrage du serveur
        app.listen(port, () => {
            console.log(`🚀 Serveur lancé sur http://localhost:${port}`);
        });

    } catch (err) {
        console.error("❌ Erreur de connexion à MongoDB :", err);
    }
}

startServer();
