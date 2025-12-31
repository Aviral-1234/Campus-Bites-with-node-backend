const pool = require("../db/index");

function getAllItems(req, res) {
    try{
        const response = pool.query(
            "SELECT * FROM items_entity",
            (error,result)=>{
                if(error){
                    throw error;
                }
                res.status(200).json(result.rows);
            }
        );
    }
    catch(error){
        res.status(500).json({error: "Internal Server Error", details: error.message});
    }
}

module.exports = { getAllItems };