"use client";

import { useCallback, useState } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import { getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { BN, AnchorProvider, Program, Idl } from "@coral-xyz/anchor";
import { getKoperasiPDA, getVaultPDA, getAnggotaPDA } from "@/lib/program";
import { TOKEN_MINT } from "@/lib/constants";
import idl from "@/lib/idl.json";

const MINT_PK = new PublicKey(TOKEN_MINT);

export function useTransaksi() {
  const { connection }        = useConnection();
  const { publicKey, wallet } = useWallet();
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash]   = useState<string | null>(null);
  const [error, setError]     = useState<string | null>(null);

  const getProgram = useCallback(() => {
    const adapter = (wallet as any)?.adapter ?? wallet;
    if (!adapter || !publicKey) return null;
    const provider = new AnchorProvider(connection, adapter as any, {
      commitment: "confirmed",
      preflightCommitment: "confirmed",
      skipPreflight: true,
    });
    return new Program(idl as Idl, provider);
  }, [connection, wallet, publicKey]);

  // ─── Initialize Koperasi ───
  const initKoperasi = useCallback(async (namaKoperasi: string) => {
    if (!publicKey) return null;
    setLoading(true);
    setError(null);
    setTxHash(null);
    try {
      const program = getProgram();
      if (!program) throw new Error("Wallet belum siap. Coba lagi.");

      const [koperasiPDA] = getKoperasiPDA(publicKey);
      const [vaultPDA]    = getVaultPDA(publicKey);

      const tx = await (program.methods as any)
        .initializeKoperasi(namaKoperasi)
        .accounts({
          koperasi:      koperasiPDA,
          vault:         vaultPDA,
          mint:          MINT_PK,
          pengurus:      publicKey,
          tokenProgram:  TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
          rent:          SYSVAR_RENT_PUBKEY,
        })
        .rpc();

      setTxHash(tx);
      return tx as string;
    } catch (e: any) {
      const msg = e?.message ?? "Transaksi gagal";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [publicKey, getProgram]);

  // ─── Daftar Anggota ───
  const daftarAnggota = useCallback(async (koperasiPDA: PublicKey) => {
    if (!publicKey) return null;
    setLoading(true);
    setError(null);
    try {
      const program = getProgram();
      if (!program) throw new Error("Wallet belum siap. Coba lagi.");

      const [anggotaPDA] = getAnggotaPDA(koperasiPDA, publicKey);

      const tx = await (program.methods as any)
        .daftarAnggota()
        .accounts({
          koperasi:       koperasiPDA,
          anggotaAccount: anggotaPDA,
          anggota:        publicKey,
          systemProgram:  SystemProgram.programId,
        })
        .rpc();

      setTxHash(tx);
      return tx as string;
    } catch (e: any) {
      setError(e?.message ?? "Transaksi gagal");
      return null;
    } finally {
      setLoading(false);
    }
  }, [publicKey, getProgram]);

  // ─── Deposit ───
  const deposit = useCallback(async (
    koperasiPDA: PublicKey,
    pengurusPubkey: PublicKey,
    jumlah: number
  ) => {
    if (!publicKey) return null;
    setLoading(true);
    setError(null);
    try {
      const program = getProgram();
      if (!program) throw new Error("Wallet belum siap. Coba lagi.");

      const [vaultPDA]   = getVaultPDA(pengurusPubkey);
      const [anggotaPDA] = getAnggotaPDA(koperasiPDA, publicKey);
      const ataAnggota   = await getAssociatedTokenAddress(MINT_PK, publicKey);

      const tx = await (program.methods as any)
        .deposit(new BN(jumlah))
        .accounts({
          koperasi:       koperasiPDA,
          anggotaAccount: anggotaPDA,
          vault:          vaultPDA,
          ataAnggota,
          mint:           MINT_PK,
          anggota:        publicKey,
          tokenProgram:   TOKEN_PROGRAM_ID,
        })
        .rpc();

      setTxHash(tx);
      return tx as string;
    } catch (e: any) {
      console.error("Full error:", e);
      console.error("Error logs:", e?.logs);
      console.error("Error message:", e?.message);
      setError(e?.message ?? "Transaksi gagal");
      return null;
    }
    finally {
      setLoading(false);
    }
  }, [publicKey, getProgram]);

  // ─── Distribute Yield ───
  const distributeYield = useCallback(async (
    pengurusPubkey: PublicKey,
    anggotaWallets: PublicKey[],
    totalYield: number
  ) => {
    if (!publicKey) return null;
    setLoading(true);
    setError(null);
    try {
      const program = getProgram();
      if (!program) throw new Error("Wallet belum siap. Coba lagi.");

      const [koperasiPDA] = getKoperasiPDA(pengurusPubkey);
      const [vaultPDA]    = getVaultPDA(pengurusPubkey);

      let lastTx = "";
      for (const anggotaWallet of anggotaWallets) {
        const [anggotaPDA] = getAnggotaPDA(koperasiPDA, anggotaWallet);
        const ataAnggota   = await getAssociatedTokenAddress(MINT_PK, anggotaWallet);

        lastTx = await (program.methods as any)
          .distributeYield(new BN(totalYield))
          .accounts({
            koperasi:       koperasiPDA,
            anggotaAccount: anggotaPDA,
            vault:          vaultPDA,
            ataAnggota,
            mint:           MINT_PK,
            pengurus:       publicKey,
            tokenProgram:   TOKEN_PROGRAM_ID,
          })
          .rpc();
      }

      setTxHash(lastTx);
      return lastTx;
    } catch (e: any) {
      setError(e?.message ?? "Transaksi gagal");
      return null;
    } finally {
      setLoading(false);
    }
  }, [publicKey, getProgram]);

  return {
    loading,
    txHash,
    error,
    setError,
    initKoperasi,
    daftarAnggota,
    deposit,
    distributeYield,
  };
}