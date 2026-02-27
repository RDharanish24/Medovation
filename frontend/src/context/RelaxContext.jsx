import React, { createContext, useContext, useState, useEffect } from 'react';

const RelaxContext = createContext();

export const useRelax = () => useContext(RelaxContext);

export const RelaxProvider = ({ children }) => {
    // Load initial state from localStorage if available
    const [points, setPoints] = useState(() => {
        const saved = localStorage.getItem('relaxPoints');
        return saved ? parseInt(saved, 10) : 0;
    });

    const [cycles, setCycles] = useState(() => {
        const saved = localStorage.getItem('relaxCycles');
        return saved ? JSON.parse(saved) : {};
    });

    // Save to localStorage whenever state changes
    useEffect(() => {
        localStorage.setItem('relaxPoints', points);
    }, [points]);

    useEffect(() => {
        localStorage.setItem('relaxCycles', JSON.stringify(cycles));
    }, [cycles]);

    const completeActivity = (activityId, earnedPoints) => {
        setPoints((prev) => prev + earnedPoints);
        setCycles((prev) => ({
            ...prev,
            [activityId]: (prev[activityId] || 0) + 1,
        }));
    };

    return (
        <RelaxContext.Provider value={{ points, cycles, completeActivity }}>
            {children}
        </RelaxContext.Provider>
    );
};
