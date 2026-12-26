"use client";

import { useSyncExternalStore } from "react";

import { memberCookie } from "@/lib/account";

const subscribe = () => () => {};
const readMember = () => document.cookie.split("; ").includes(`${memberCookie}=1`);

/** Açık sayfalar herkes için aynı ve hazır gelir; üye olup olmadığına tarayıcıda bakılır. */
export const useIsMember = () => useSyncExternalStore(subscribe, readMember, () => false);
