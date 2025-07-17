import React, { useState } from "react";
import { auth, db } from "./firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ref, push } from "firebase/database";

function App() {
  const [user, setUser] = useState(null);
  const [coords, setCoords] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const login = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, senha);
      setUser(userCredential.user);
    } catch (error) {
      alert("Erro ao logar: " + error.message);
    }
  };

  const iniciarRastreamento = () => {
    if (!navigator.geolocation) {
      alert("Geolocalização não suportada!");
      return;
    }

    const id = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });
        try {
          await push(ref(db, "locations"), {
            uid: user.uid,
            latitude,
            longitude,
            timestamp: new Date().toISOString(),
          });
        } catch (err) {
          console.error("Erro ao salvar no Realtime Database:", err);
        }
      },
      (err) => alert("Erro ao obter localização: " + err.message),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
    );
    setWatchId(id);
  };

  const pararRastreamento = () => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  };

  if (!user) {
    return (
      <div className="login">
        <h2>Login</h2>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        <button onClick={login}>Entrar</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2>Bem-vindo, {user.email}</h2>
      <button onClick={iniciarRastreamento}>Iniciar Rastreamento</button>
      <button onClick={pararRastreamento}>Parar Rastreamento</button>
      {coords && <p>Lat: {coords.latitude}, Lng: {coords.longitude}</p>}
    </div>
  );
}

export default App;
