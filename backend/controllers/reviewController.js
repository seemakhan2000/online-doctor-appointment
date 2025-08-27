const Review = require("../models/Review");

exports.getReviewsByDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const reviews = await Review.find({ doctor: doctorId }).populate("user", "name");
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews", error });
  }
};

exports.submitReview = async (req, res) => {
  try {
    const { doctor, rating, comment } = req.body;

    const newReview = new Review({
      doctor,
      rating,
      comment,
    });

    await newReview.save();
    res.status(201).json({ message: "Review submitted", review: newReview });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit review", error });
  }
};
