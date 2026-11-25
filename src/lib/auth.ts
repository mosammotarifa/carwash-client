import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_MONGODB_URL!);
const db = client.db('car-wash');

export const auth = betterAuth({
   user: {
       additionalFields: {
          role: {
              type: "string",
              input: false
            } 
        }
    },
     emailAndPassword: { 
    enabled: true, 
  }, 
  database: mongodbAdapter(db, {
    client,
  }),
});