import express from "express";
import internalRecidive from "../internal/recidive.js";
import jwtdecode from "../lib/express/jwt-decode.js";
import { recidive as logger } from "../logger.js";

const router = express.Router({
	caseSensitive: true,
	strict: true,
	mergeParams: true,
});

/**
 * GET /recidive-blocks — the current blocks + tier stats
 */
router
	.route("/")
	.options((_, res) => {
		res.sendStatus(204);
	})
	.all(jwtdecode())
	.get(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_blocks:list");
			res.status(200).json(await internalRecidive.getBlocks());
		} catch (err) {
			next(err);
		}
	})

	/**
	 * POST /recidive-blocks — a manual ban (operator override)
	 */
	.post(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_blocks:ban");
			res.status(201).json(await internalRecidive.ban(req.body?.ip, req.body?.hours));
		} catch (err) {
			next(err);
		}
	});

/**
 * POST /recidive-blocks/check — one manual detector run
 */
router
	.route("/check")
	.options((_, res) => {
		res.sendStatus(204);
	})
	.all(jwtdecode())
	.post(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_blocks:check");
			res.status(200).json(await internalRecidive.check());
		} catch (err) {
			next(err);
		}
	});

/**
 * DELETE /recidive-blocks/:ip — the manual unban
 */
router
	.route("/:ip")
	.options((_, res) => {
		res.sendStatus(204);
	})
	.all(jwtdecode())
	.delete(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_blocks:delete");
			res.status(200).json(await internalRecidive.unban(req.params?.ip));
		} catch (err) {
			next(err);
		}
	});

export default router;
