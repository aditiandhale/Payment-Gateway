import { useState } from 'react';

const KEY = "timelock_demo_v1";

export const OVER_SECONDS = 10; 

export const LOCKS =  [
        {
            id: "L-101",
            name: "Locker A1",
            rate: 100,
        }, 
        {
            id: "L-102",
            name: "Bike lock B4",
            rate: 100,
        },
        {
            id: "L-103",
            name: "Cycle lock C2",
            rate: 150,
        }
    ];


// rate = Rs per hour. Plans give a small discount for longer durations.
export const PLANS = [
    {
        mins: 30,
        label: "30 mins",
        factor: 0.6
    },
    {
        mins: 60,
        label: "1 hour",
        factor: 1
    }, 
    {
        mins: 120,
        label: "2 hours",
        factor: 1.8
    }, 
    {
        mins: 180,
        label: "3 hours",
        factor: 2.5
    },
];

export const price = (lock, plan) => Math.round(lock.rate * plan.factor);

export const money = (n) => "₹" + n.toLocaleString("en-IN");

export const pad = (n) => String(n).padStart(2, "0");

export const fmt = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${pad(Math.floor(s / 3600))} : ${pad(
        Math.floor((s % 3600) / 60),
    )} : ${pad(s % 60)}`;
};

export const when = (t) => 
    new Date(t).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });

// What we save: one session PER LOCK, like {"L-101": {...session}, "L-102": {...}}
const load = () => {
    try { 
        // const d = JSON.parse(localStorage.getItem(KEY)) || {};
        // if (d && d.locks) return d;
        return JSON.parse(localStorage.getItem(KEY) || {});
    } catch {}
    return {};
}

const save = (all) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(all));
    } catch {}
};

const newPayId = () => "PAY" + Math.random().toString(36).slice(2, 10).toUpperCase();

export function useStore() {
    const [sessions, setSessions] = useState(load);

    // put (or remove) the session of one lock, then save and show it
    const put = (lockId, s) => {
        const next = { ...sessions };
        if (s) next[lockId] = s;
        else delete next[lockId];
        save(next);
        setSessions(next);
    };

    const start = (lock, plan, method) => {
        put(lock.id, {
            id: "SES-" + Date.now().toString(36).toUpperCase(),
            startAt: Date.now(),
            endAt: Date.now() + plan.mins * 60000,
            mins: plan.mins,
            amount: price(lock, plan),
            locked: true,
            method,
            payId: newPayId(),
        });
    };

    const addTime = (lock, plan, method) => {
        const s = sessions[lock.id];
        put(lock.id, {
            ...s,
            endAt: s.endAt + plan.mins * 60000,
            mins: s.mins + plan.mins,
            amount: s.amount + price(lock, plan),
            method,
            payId: newPayId(),
        });
    };

    const setLocked = (lockId, locked) => {
        put(lockId, {...sessions[lockId], locked});
    }

    const clear = (lockId) => put(lockId, null);

    return { sessions, start, addTime, setLocked, clear };
}




