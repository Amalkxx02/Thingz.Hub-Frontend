import React, { useState } from "react";
import { Link } from "react-router-dom";

import Logo from "../components/Logo";

import ProfileDropdown from "../components/Dashboard/ProfileDropdown";
import { ThemeToggle } from "../components/common/ThemeToggle";

import DevicesManager from "../components/Dashboard/Devices/DevicesManager";
import DeviceDetails from "../components/Dashboard/Devices/DeviceDetails";
import ThingsManager from "../components/Dashboard/Things/ThingsManager";
import HomeManager from "../components/Dashboard/HomeManager";
import { VectorBackground } from "../components/styles/VectorBackground";

const Dashboard = ({ page = "" }) => {
  // React.useEffect(() => {
  //   const fetchActive = async () => {
  //     try {
  //       const things = await thingService.getThingzWithMeta();
  //       const ids = [...new Set(things.map((t) => t.device_id || t.deviceId))];
  //       setActiveDeviceIds(ids);
  //     } catch (err) {
  //       console.error("Topology_Sync_Fault:", err);
  //     }
  //   };
  //   fetchActive();
  // }, [page]); // Re-sync when switching pages or on mount

  // const cachedDevices = JSON.parse(
  //   localStorage.getItem("hub_node_inventory") || "[]",
  // ).filter((d) => activeDeviceIds.includes(d.id));
  // const cachedThings = JSON.parse(
  //   localStorage.getItem("hub_meta_inventory") || "[]",
  // );

  const navLinks = [
    {
      label: "Devices",
      path: "/devices",
      id: "devices",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>
        </svg>
      ),
    },
    {
      label: "Things",
      path: "/things",
      id: "things",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
        </svg>
      ),
    },
  ];

  const getPageHeader = () => {
    switch (page) {
      case "":
        return {
          title: "Home_Center",
          subtitle: "LIVE_MESH_OVERVIEW",
          count: null,
        };
      case "devices":
        return {
          title: "Device_Inventory",
          subtitle: "TOTAL_NODES_ACTIVE",
          // count: cachedDevices.length,
        };
      case "things":
        return {
          title: "Thing_Repository",
          subtitle: "TOTAL_VIRTUAL_OBJECTS",
          // count: cachedThings.length,
        };
      case "device":
        return {
          title: "Device_Details",
          subtitle: "NODE_INSPECTION",
        };
      default:
        return {
          title: "Hub_Dashboard",
          subtitle: "SYSTEM_STATUS_STABLE",
          count: null,
        };
    }
  };

  const header = getPageHeader();

  const renderContent = () => {
    switch (page) {
      case "":
        return <HomeManager />;

      case "devices":
        return <DevicesManager />;
      case "device":
        return <DeviceDetails />;

      case "things":
        return <ThingsManager />;

      default:
        return <HomeManager />;
    }
  };

  return (
    <div
      className={`relative h-[100dvh] w-full flex flex-col overflow-hidden bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-white transition-colors duration-200`}
    >
      <VectorBackground />

      {/* Top Header */}
      <header
        className={`relative z-30 shrink-0 flex items-center justify-between py-3 px-5 border-b border-slate-200/80 dark:border-white/5 bg-white/80 dark:bg-[#0D1017]/80 backdrop-blur-md`}
      >
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <ProfileDropdown />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative z-20">
        {/* Sidebar */}
        <aside
          className={`hidden md:flex w-16 hover:w-52 transition-all duration-250 ease-in-out flex-col py-4 group overflow-hidden border-r border-slate-200/80 dark:border-white/5 bg-white/60 dark:bg-[#0D1017]/60 backdrop-blur-sm`}
        >
          <nav className="flex flex-col gap-1 w-full px-2 mt-2">
            {/* Home link */}
            <Link
              to="/"
              className={`h-10 rounded-lg font-medium text-sm transition-all duration-200 flex items-center overflow-hidden whitespace-nowrap ${
                page === ""
                  ? "bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/5"
              }`}
            >
              <div className="min-w-[3rem] flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-sm">
                Home
              </span>
            </Link>

            <div className="h-px bg-slate-200 dark:bg-white/5 mx-2 my-1" />

            {navLinks.map((link) => {
              const isActive = page === link.id;
              return (
                <Link
                  key={link.id}
                  to={link.path}
                  className={`h-10 rounded-lg font-medium text-sm transition-all duration-200 flex items-center overflow-hidden whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/5"
                  }`}
                >
                  <div className="min-w-[3rem] flex items-center justify-center">
                    {link.icon}
                  </div>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-sm">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col relative overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden relative z-30 shrink-0 flex items-center justify-around w-full border-t border-slate-200/80 dark:border-white/5 bg-white/90 dark:bg-[#0D1017]/90 backdrop-blur-md py-2 px-4">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg transition-all duration-200 ${
            page === "" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span className="text-[10px] font-medium">Home</span>
        </Link>
        {navLinks.map((link) => {
          const isActive = page === link.id;
          return (
            <Link
              key={link.id}
              to={link.path}
              className={`flex flex-col items-center justify-center gap-1 px-4 py-1.5 rounded-lg transition-all duration-200 ${
                isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {link.icon}
              <span className="text-[10px] font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Dashboard;
