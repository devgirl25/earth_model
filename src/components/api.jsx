import { useEffect, useState } from "react";

function NasaApod() {
  const [data, setData] = useState(null);
  const NASA_KEY = "YOUR_API_KEY"; // replace with your key

  useEffect(() => {
    fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_KEY}`)
      .then((res) => res.json())
      .then((data) => setData(data))
      .catch((err) => console.error("Error fetching NASA API:", err));
  }, []);

  return (
    <div style={{ textAlign: "center", padding: 20 }}>
      <h1>{data?.title}</h1>
      {data?.url && <img src={data.url} alt={data.title} width="600" />}
      <p>{data?.explanation}</p>
    </div>
  );
}

export default NasaApod;
