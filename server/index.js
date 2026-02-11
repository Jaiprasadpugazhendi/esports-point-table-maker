
import express from 'express';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database Setup
const __dirname = dirname(fileURLToPath(import.meta.url));
const file = join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const defaultData = {
    users: [],
    tournaments: [],
    teams: [],
    logs: []
};
const db = new Low(adapter, defaultData);

// Initialize DB
await db.read();
db.data = db.data || defaultData;

// Seed Default Admin if not exists
const adminEmail = 'admin@scrimhub.com';
if (!db.data.users.find(u => u.email === adminEmail)) {
    const defaultAdmin = {
        id: 'u-admin-seed',
        email: adminEmail,
        password: 'password123', // Default password
        role: 'Super Admin', // Matches UserRole.SUPER_ADMIN
        profile: {
            uid: 'LH-ADMIN-001',
            rating: 9999
        },
        createdAt: Date.now()
    };
    db.data.users.push(defaultAdmin);
}

await db.write();

// Helper functions (mimicking the random ID generation from frontend)
const generateUID = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const part2 = chars[Math.floor(Math.random() * chars.length)];
    return `LH-${part1}-${part2}`;
};

// --- Routes ---

// USERS
app.get('/api/users', async (req, res) => {
    await db.read();
    // Return users without passwords
    const safeUsers = db.data.users.map(({ password, ...u }) => u);
    res.json(safeUsers);
});

app.post('/api/auth/register', async (req, res) => {
    await db.read();
    const { email, password } = req.body;

    if (db.data.users.find(u => u.email === email)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const isFirstUser = db.data.users.length === 0;
    const newUser = {
        id: `u-${Date.now()}`,
        email,
        password, // In a real app, hash this!
        role: isFirstUser ? 'super_admin' : 'player',
        profile: {
            uid: generateUID(),
            rating: 1200
        },
        createdAt: Date.now()
    };

    db.data.users.push(newUser);
    await db.write();

    // Return without password
    const { password: _, ...safeUser } = newUser;
    res.json(safeUser);
});

app.post('/api/auth/login', async (req, res) => {
    await db.read();
    const { email, password } = req.body;
    const user = db.data.users.find(u => u.email === email && u.password === password);

    if (user) {
        // Return without password
        const { password: _, ...safeUser } = user;
        res.json(safeUser);
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

app.post('/api/auth/google', async (req, res) => {
    await db.read();
    const { email } = req.body;
    let user = db.data.users.find(u => u.email === email);

    if (!user) {
        const isFirstUser = db.data.users.length === 0;
        user = {
            id: `u-google-${Date.now()}`,
            email,
            role: isFirstUser ? 'super_admin' : 'player', // Note: enum mapping might be needed if strictly typed on FE
            profile: {
                uid: generateUID(),
                rating: 1200
            },
            createdAt: Date.now()
        };
        db.data.users.push(user);
        await db.write();
    }

    // Return without password (if it existed)
    const { password: _, ...safeUser } = user;
    res.json(safeUser);
});

app.put('/api/users/:id', async (req, res) => {
    await db.read();
    const { id } = req.params;
    const updatedUser = req.body;
    const index = db.data.users.findIndex(u => u.id === id);

    if (index !== -1) {
        // Keep existing password if not provided in update (frontend usually sends the whole object, so be careful)
        // Ideally we merge. If updatedUser has no password field, we should preserve the old one? 
        // Or if the frontend sends the object *without* the password (because it fetched it without), 
        // we might accidentally delete the password if we just overwrite.

        const existingUser = db.data.users[index];
        const mergedUser = { ...existingUser, ...updatedUser };

        // Ensure we don't lose the password if the incoming update didn't have it (which it won't, if fetched from API)
        if (!updatedUser.password && existingUser.password) {
            mergedUser.password = existingUser.password;
        }

        db.data.users[index] = mergedUser;
        await db.write();

        const { password: _, ...safeUser } = mergedUser;
        res.json(safeUser);
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    await db.read();
    const { id } = req.params;
    db.data.users = db.data.users.filter(u => u.id !== id);
    await db.write();
    res.json({ success: true });
});

// TOURNAMENTS
app.get('/api/tournaments', async (req, res) => {
    await db.read();
    res.json(db.data.tournaments);
});

app.post('/api/tournaments', async (req, res) => {
    await db.read();
    // Handles creating OR updating list (the FE sends the whole list sometimes in db.saveTournaments)
    // But ideally we should have create/update endpoints. 
    // The frontend logic `db.saveTournaments(tournaments)` saves the WHOLE list. 
    // To minimize frontend changes, we can support a 'bulk replace' or just keep specific CRUD.
    // If the body is an array, we replace. If it's an object, we add/update.

    if (Array.isArray(req.body)) {
        db.data.tournaments = req.body;
        await db.write();
        res.json({ success: true, count: req.body.length });
    } else {
        // Individual create
        const newTournament = req.body;
        db.data.tournaments.push(newTournament);
        await db.write();
        res.json(newTournament);
    }
});

// TEAMS
app.get('/api/teams', async (req, res) => {
    await db.read();
    res.json(db.data.teams);
});

app.post('/api/teams', async (req, res) => {
    await db.read();
    const team = req.body;

    // Validation logic from FE
    if (team.members && team.members.length > 10) {
        return res.status(400).json({ message: 'Maximum squad capacity is 10 members.' });
    }

    const index = db.data.teams.findIndex(t => t.id === team.id);
    if (index !== -1) {
        db.data.teams[index] = team;
    } else {
        db.data.teams.push(team);
    }
    await db.write();
    res.json({ success: true });
});

app.delete('/api/teams/:id', async (req, res) => {
    await db.read();
    db.data.teams = db.data.teams.filter(t => t.id !== req.params.id);
    await db.write();
    res.json({ success: true });
});

// LOGS
app.get('/api/logs', async (req, res) => {
    await db.read();
    res.json(db.data.logs);
});

app.post('/api/logs', async (req, res) => {
    await db.read();
    const log = {
        ...req.body,
        id: `log-${Date.now()}`,
        timestamp: Date.now()
    };
    db.data.logs.unshift(log); // Add to beginning
    if (db.data.logs.length > 500) db.data.logs = db.data.logs.slice(0, 500);
    await db.write();
    res.json(log);
});

// ADMIN / DATA MGMT
app.get('/api/admin/export', async (req, res) => {
    await db.read();
    res.json(db.data);
});

app.post('/api/admin/import', async (req, res) => {
    const data = req.body;
    if (data && (data.users || data.tournaments)) {
        db.data = { ...db.data, ...data };
        await db.write();
        res.json({ success: true });
    } else {
        res.status(400).json({ success: false });
    }
});

app.delete('/api/admin/clear', async (req, res) => {
    db.data = { users: [], tournaments: [], teams: [], logs: [] };
    await db.write();
    res.json({ success: true });
});

app.get('/api/stats', async (req, res) => {
    await db.read();
    res.json({
        tournaments: db.data.tournaments.length,
        teams: db.data.teams.length,
        users: db.data.users.length,
        logs: db.data.logs.length
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
