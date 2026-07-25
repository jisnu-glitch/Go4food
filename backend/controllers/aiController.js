const { parseMenuWithAI } = require("../services/aiService");
const FoodItem = require("../models/FoodItem");

const importMenu = async (req, res) => {
    try {
        const { menuData } = req.body;
        
        if (!menuData) {
            return res.status(400).json({ message: "Menu data is required." });
        }

        // Call the AI service to parse the raw menu data
        const parsedItems = await parseMenuWithAI(menuData);

        // For phase 1, we just return the parsed items.
        res.status(200).json({ 
            message: "Menu imported successfully (Scaffold)", 
            items: parsedItems 
        });
    } catch (error) {
        console.error("Error importing menu via AI:", error);
        res.status(500).json({ message: "Server error during AI menu import." });
    }
};

module.exports = {
    importMenu
};
