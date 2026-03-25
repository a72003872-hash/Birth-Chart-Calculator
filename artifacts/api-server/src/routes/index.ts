import { Router, type IRouter } from "express";
import healthRouter from "./health";
import birthchartRouter from "./birthchart";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/birthchart", birthchartRouter);

export default router;
