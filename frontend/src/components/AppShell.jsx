"use client";

import ProtectedRoute from "./ProtectedRoute";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNavbar from "./MobileNavbar";

export default function AppShell({
  title = "Home",
  showSearch = false,
  showMobileLogout = false,
  children
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white md:bg-[#F8F9FA]">
        <Sidebar />
        <div className="flex min-h-screen flex-col pb-[54px] md:pl-[76px] md:pb-0 lg:pl-[244px]">
          <Header
            title={title}
            showSearch={showSearch}
            showMobileLogout={showMobileLogout}
          />
          <main className="flex-1">{children}</main>
        </div>
        <MobileNavbar />
      </div>
    </ProtectedRoute>
  );
}

