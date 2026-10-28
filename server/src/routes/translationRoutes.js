const router = require("express").Router();
const { translateTexts } = require("../controllers/translationController");

router.post("/", translateTexts);

module.exports = router;
