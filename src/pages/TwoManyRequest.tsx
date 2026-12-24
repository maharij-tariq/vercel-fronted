import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

interface RateLimitState {
  secondsLeft?: number;
  retryAt?: string;
}

export default function TooManyRequests() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as RateLimitState) || {};

  const initialSeconds = Number(state.secondsLeft ?? 0);
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const retryAt =
    state.retryAt ||
    (initialSeconds > 0
      ? new Date(Date.now() + initialSeconds * 1000).toLocaleTimeString()
      : "");

  useEffect(() => {
    if (initialSeconds <= 0) {
      navigate("/login");
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate("/login");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [initialSeconds, navigate]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h2>Too Many Requests</h2>
      <p>
        Remaining time: <strong>{mins} min {secs} sec</strong> ({secondsLeft}s)
      </p>
      {retryAt && (
        <p>
          You can log in again after: <strong>{retryAt}</strong>
        </p>
      )}
    </div>
  );
}

