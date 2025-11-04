import express from 'express';
import cookieParser from 'cookie-parser';
import apiRouter from './src/routes';
import { errorMiddleware } from './src/middlewares/error.middleware';

const app = express();


app.use(express.json());
app.use(cookieParser());
app.use('/api', apiRouter);
app.use(errorMiddleware);

export default app;