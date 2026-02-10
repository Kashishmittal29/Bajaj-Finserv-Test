import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());

const EMAIL = process.env.OFFICIAL_EMAIL;

/* Utility functions */
const isPrime = (n) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a * b) / gcd(a, b);

/* GET /health */
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL,
  });
});

/* POST /bfhl */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;
    const key = Object.keys(body)[0];

    if (!key) throw "Invalid request body";

    let data;

    switch (key) {
      case "fibonacci": {
        const n = body.fibonacci;
        if (!Number.isInteger(n) || n < 0) throw "Invalid fibonacci input";

        const fib = [0, 1];
        for (let i = 2; i < n; i++) {
          fib.push(fib[i - 1] + fib[i - 2]);
        }
        data = fib.slice(0, n);
        break;
      }

      case "prime": {
        const arr = body.prime;
        if (!Array.isArray(arr)) throw "Invalid prime input";
        data = arr.filter(isPrime);
        break;
      }

      case "lcm": {
        const arr = body.lcm;
        if (!Array.isArray(arr)) throw "Invalid lcm input";
        data = arr.reduce((a, b) => lcm(a, b));
        break;
      }

      case "hcf": {
        const arr = body.hcf;
        if (!Array.isArray(arr)) throw "Invalid hcf input";
        data = arr.reduce((a, b) => gcd(a, b));
        break;
      }

      case "AI": {
        const question = body.AI;

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [{ parts: [{ text: question }] }],
          }
        );

        data =
          response.data.candidates[0].content.parts[0].text.split(" ")[0];
        break;
      }

      default:
        throw "Unknown key";
    }

    res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data,
    });
  } catch (err) {
    res.status(400).json({
      is_success: false,
      message: err.toString(),
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
