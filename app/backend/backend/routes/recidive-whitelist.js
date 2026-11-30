import express from "express";
import internalRecidive from "../internal/recidive.js";
import jwtdecode from "../lib/express/jwt-decode.js";

const router = express.Router({
	caseSensitive: true,
	strict: true,
	mergeParams: true,
});

/**
 * GET /recidive-whitelist — the never-block list
 */
router
	.route("/")
	.options((_, res) => {
		res.sendStatus(204);
	})
	.all(jwtdecode())
	.get(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_whitelist:get");
			res.status(200).json(await internalRecidive.getWhitelist());
		} catch (err) {
			next(err);
		}
	})

	/**
	 * PUT /recidive-whitelist — replace the whole list
	 */
	.put(async (req, res, next) => {
		try {
			await res.locals.access.can("recidive_whitelist:put");
			const list = Array.isArray(req.body?.list) ? req.body.list : [];
			res.status(200).json(await internalRecidive.updateWhitelist(list));
		} catch (err) {
			next(err);
		}
	});

export default router;
