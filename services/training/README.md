# LearnAI Windows training engines

Training Lab uses the Built-in engine by default. The Python service adds seven
scikit-learn classifiers and a separate PyTorch CPU neural network for Dataset
Builder data. The result panel identifies the library used. Python models
live in service memory and must be trained again after a restart.

## Demo on Windows

Open Dataset Builder, select **Get data & start** under **Recognise a flower**,
and choose a **Training engine**. Use **scikit-learn** with **Random Forest**
or choose **PyTorch neural network**, then press **Train model**. Compare
held-out test accuracy and inspect the neural network diagram after training.

The optional bundled Windows EXE starts its training runtime on demand and
needs no Python installation. The service listens at `127.0.0.1:8000`. Use a
different machine for a second simultaneous demo, or reuse the same service
for other LearnAI windows on this computer.

With a standard desktop package, install Python and the dependencies in
`requirements.txt` once. LearnAI then starts the service using the `python`
command on PATH. For browser development, run this from `services/training`:

```powershell
python -m pip install -r requirements.txt
python desktop_server.py
```

## Build the portable EXE with Python included

Install the CPU build of PyTorch and the training and access build requirements
into your Windows build environment. From the repository root run:

```powershell
npm.cmd run electron:portable:python --workspace @learnai/desktop -- --publish never
```

The executable is written to `app/dist-electron/LearnAI.exe`. This build is
larger because it includes PyTorch, scikit-learn and their runtime dependencies.
