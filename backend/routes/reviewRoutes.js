const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");


router.get("/:doctorId", reviewController.getReviewsByDoctor);


router.post("/", reviewController.submitReview);

module.exports = router;
