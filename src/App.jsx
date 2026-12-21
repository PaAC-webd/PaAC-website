import React from "react";
import Home from "./components/Home/home";
import Events from "./components/Events/Events";
import Member from "./components/People/People";
import Gallery from "./components/Gallery/Gallery";
import Contact from "./components/Contact/Contact";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Library from "./components/Library/Library";
import OpenProjects from "./components/OpenProjects/OpenProjects";
import ProjectRegistration from "./components/OpenProjects/ProjectRegistration";
import Layout from "./components/Layout";
import Test from "./components/Test/Test" ;


function App() {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: "/events", element: <Events /> },
        { path: "/people", element: <Member /> },
        { path: "/gallery", element: <Gallery /> },
        { path: "/contact-us", element: <Contact /> },
        { path: "/library", element: <Library /> },
        { path: "/open-projects", element: <OpenProjects /> },
        { path: "/open-projects/register", element: <ProjectRegistration /> },
      ],
    },
  ]);
  return (
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>
  );
}

export default App;
