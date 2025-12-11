import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());

app.get("/getStream", async (req, res) => {
  const { imdb, season, episode, source } = req.query;

  let embedUrl;
  if (source === "vidsrc") {
    embedUrl = season && episode
      ? `https://vidsrc.to/embed/tv/${imdb}/${season}/${episode}`
      : `https://vidsrc.to/embed/movie/${imdb}`;
  } else if (source === "gdrive") {
    embedUrl = season && episode
      ? `https://gdriveplayer.to/player.php?imdb=${imdb}&season=${season}&episode=${episode}`
      : `https://gdriveplayer.to/player.php?imdb=${imdb}`;
  } else {
    return res.json({ streams: [] });
  }

  try {
    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });
    const page = await browser.newPage();
    await page.goto(embedUrl, { waitUntil: "networkidle2" });

    const videoUrl = await page.evaluate(() => {
      const video = document.querySelector("video");
      return video ? video.src : null;
    });

    await browser.close();

    if (videoUrl) {
      return res.json({
        streams: [{ name: `${source.toUpperCase()} • Main`, title: "720p", url: videoUrl }]
      });
    } else {
      return res.json({ streams: [] });
    }
  } catch (err) {
    console.error(err);
    return res.json({ streams: [] });
  }
});

app.listen(PORT, () => console.log(`Scraper running on port ${PORT}`));
