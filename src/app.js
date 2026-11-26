import "dotenv/config";
import express from "express";
import routes from "./routes";
import "./database";
import { resolve } from "path";
import cors from "cors";

class App {
  constructor() {
    this.app = express();

    // CORS_ORIGIN (vírgula-separado) em prod; vazio/ausente reflete a origem (dev)
    this.app.use(
      cors({
        origin: process.env.CORS_ORIGIN
          ? process.env.CORS_ORIGIN.split(",")
          : true,
      })
    );
    this.middlewares();
    this.routes();
  }


  middlewares() {
    this.app.use(express.json());

    this.app.use(
      "/product-file",
      express.static(resolve(__dirname, "..", "uploads"))
    );

    this.app.use(
      "/category-file",
      express.static(resolve(__dirname, "..", "uploads"))
    );
  }

  routes() {
    this.app.use(routes);
  }
}

export default new App().app;
