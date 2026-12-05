"""Unit tests for the end-to-end ViT inference and Attention Rollout pipeline."""

import unittest
from PIL import Image
import numpy as np

from inference.predictor import SkinLesionPredictor
from config import CLASSES


class TestInferencePipeline(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.predictor = SkinLesionPredictor()

    def test_predict_structure(self):
        # Create a test synthetic RGB PIL image
        test_img = Image.fromarray(np.random.randint(0, 255, (256, 256, 3), dtype=np.uint8))

        result = self.predictor.predict(test_img, generate_gradcam=True)

        self.assertIn("top_class_code", result)
        self.assertIn("top_confidence", result)
        self.assertIn("breakdown", result)
        self.assertIn("gradcam_image", result)
        self.assertIn("raw_cam_map", result)

        self.assertEqual(len(result["breakdown"]), len(CLASSES))
        self.assertIsInstance(result["gradcam_image"], Image.Image)
        self.assertEqual(result["gradcam_image"].size, test_img.size)
        self.assertEqual(result["raw_cam_map"].shape, (14, 14))
        self.assertTrue(0.0 <= result["raw_cam_map"].min() <= result["raw_cam_map"].max() <= 1.0)


if __name__ == "__main__":
    unittest.main()
