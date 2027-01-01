"use client";

import { Toaster } from "react-hot-toast";

const ToasterContext = () => (
  <Toaster
    toastOptions={{
      className: "!bg-panel !text-ink !rounded-2xl !border !border-line",
    }}
  />
);

export default ToasterContext;
