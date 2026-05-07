"use client";

import { useEffect, useState, useCallback } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { Program, AnchorProvider, Idl } from "@coral-xyz/anchor";
import { getKoperasiPDA, getAnggotaPDA } from "@/lib/program";
import idl from "@/lib/idl.json";

export interface KoperasiData {
  nama: string;
  pengurus: string;
  totalSimpanan: number;
  jumlahAnggota: number;
  danaCadangan: number;
  totalYield: number;
}

export interface AnggotaData {
  wallet: string;
  koperasi: string;
  jumlahSimpanan: number;
  totalShu: number;
  bergabungSejak: number;
}

export function useKoperasi() {
  const { connection }        = useConnection();
  const { publicKey, wallet } = useWallet();

  const [koperasi, setKoperasi]             = useState<KoperasiData | null>(null);
  const [anggota, setAnggota]               = useState<AnggotaData | null>(null);
  const [loading, setLoading]               = useState(false);
  const [koperasiExists, setKoperasiExists] = useState(false);
  const [isRegistered, setIsRegistered]     = useState(false);
  const [checked, setChecked]               = useState(false);

  const fetchKoperasi = useCallback(async () => {
    if (!publicKey) return;

    const adapter = (wallet as any)?.adapter ?? wallet;
    if (!adapter) return;

    setLoading(true);
    try {
      const provider = new AnchorProvider(connection, adapter as any, {
        commitment: "confirmed",
        preflightCommitment: "confirmed",
        skipPreflight: true,
      });
      const program = new Program(idl as Idl, provider);
      const [koperasiPDA] = getKoperasiPDA(publicKey);

      const data = await (program.account as any).koperasiAccount.fetch(koperasiPDA);

      setKoperasi({
        nama:          data.nama,
        pengurus:      data.pengurus.toBase58(),
        totalSimpanan: data.totalSimpanan.toNumber(),
        jumlahAnggota: data.jumlahAnggota,
        danaCadangan:  data.danaCadangan.toNumber(),
        totalYield:    data.totalYield.toNumber(),
      });
      setKoperasiExists(true);
    } catch {
      setKoperasiExists(false);
      setKoperasi(null);
    } finally {
      setLoading(false);
      setChecked(true);
    }
  }, [publicKey, wallet, connection]);

  const fetchAnggota = useCallback(async (koperasiPDA: PublicKey) => {
    if (!publicKey) return;
    const adapter = (wallet as any)?.adapter ?? wallet;
    if (!adapter) return;

    try {
      const provider = new AnchorProvider(connection, adapter as any, {
        commitment: "confirmed",
      });
      const program      = new Program(idl as Idl, provider);
      const [anggotaPDA] = getAnggotaPDA(koperasiPDA, publicKey);
      const data         = await (program.account as any).anggotaAccount.fetch(anggotaPDA);

      setAnggota({
        wallet:         data.wallet.toBase58(),
        koperasi:       data.koperasi.toBase58(),
        jumlahSimpanan: data.jumlahSimpanan.toNumber(),
        totalShu:       data.totalShu.toNumber(),
        bergabungSejak: data.bergabungSejak.toNumber(),
      });
      setIsRegistered(true);
    } catch {
      setIsRegistered(false);
      setAnggota(null);
    }
  }, [publicKey, wallet, connection]);

  useEffect(() => {
    if (!publicKey) {
      setChecked(true);
      setKoperasiExists(false);
      return;
    }

    // Delay untuk pastikan wallet adapter sudah fully initialized
    const timer = setTimeout(() => {
      fetchKoperasi();
    }, 1000);

    return () => clearTimeout(timer);
  }, [publicKey, fetchKoperasi]);

  return {
    koperasi,
    anggota,
    loading,
    koperasiExists,
    isRegistered,
    checked,
    fetchKoperasi,
    fetchAnggota,
  };
}