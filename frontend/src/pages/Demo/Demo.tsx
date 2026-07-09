import { useEffect, useState } from "react";
import reactLogo from "../../assets/react.svg";
import viteLogo from "../../../public/vite.svg";
import "./Demo.scss";
import DatasetForm from "../../components/DatasetForm/DatasetForm";
import { useAuthentication } from "../../helpers/AuthContext.ts";
import { Role } from "../../types/Role.ts";
import { frontendConfig } from "../../config.ts";

function DatabaseDemo() {
  const [data, setData] = useState("");

  useEffect(() => {
    (async (): Promise<void> => {
      const response = await fetch(`${frontendConfig.apiBaseUrl.replace(/\/api$/, "")}/healthz`);
      const payload = (await response.json()) as { ok: boolean };
      setData(payload.ok ? "Backend API reachable" : "Backend API unavailable");
    })();
  }, []);

  return (
    <>
      <h2>Backend status:</h2>
      <p>{data}</p>
    </>
  );
}

function App() {
  const [count, setCount] = useState(0);

  const { role } = useAuthentication();

  return (
    <>
      <p>Current role is {Role[role].toLowerCase()}</p>
      <DatasetForm />
      <DatabaseDemo />
      <div>
        <h1>This is the Demo Page!</h1>
        <a href="https://vitejs.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  );
}

export default App;
