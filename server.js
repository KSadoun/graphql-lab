import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/connection.js";
import cors from "cors";
import { graphqlHTTP } from "express-graphql";
import schema from "./schemas/schema.js";
import { companyLoader } from "./dataLoader/loaders.js";
dotenv.config();

const app = express();

connectDB();


app.use(cors());

app.use(express.json());


// rest api

app.get('/' , (req , res)=>{
    res.send("Hello World");
})

let x =1;

app.use('/graphql' , graphqlHTTP((req,res) =>{
    return {
        schema,
        graphiql:true,
        context:{
            companyLoader:companyLoader
        }
    }
}))


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});