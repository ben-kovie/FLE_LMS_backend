import Category from "../models/categoryModel.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// LIST CATEGORIES (any authenticated user - used by instructors when
// creating a course, so they pick from the admin-curated list instead
// of typing their own free-text category)
export const listCategories = asyncWrapper(
  async (req, res) => {
    const categories = await Category.find()
      .sort({ name: 1 })
      .select("name description");

    res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  }
);
