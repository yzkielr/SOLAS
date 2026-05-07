import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";
import { Program, AnchorProvider, Idl, setProvider } from "@coral-xyz/anchor";
import { PROGRAM_ID } from "./constants";
import idl from "./idl.json";

export const CONNECTION = new Connection(
  clusterApiUrl("devnet"),
  {
    commitment: "confirmed",
    confirmTransactionInitialTimeout: 60000,
  }
);

export const PROGRAM_ID_PUBKEY = new PublicKey(PROGRAM_ID);

export function getProgram(wallet: any): Program {
  const provider = new AnchorProvider(CONNECTION, wallet, {
    commitment: "confirmed",
    preflightCommitment: "confirmed",
    skipPreflight: false,
  });
  setProvider(provider);
  return new Program(idl as Idl, provider);
}

export function getKoperasiPDA(pengurusPubkey: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("koperasi"), pengurusPubkey.toBuffer()],
    PROGRAM_ID_PUBKEY
  );
}

export function getVaultPDA(pengurusPubkey: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), pengurusPubkey.toBuffer()],
    PROGRAM_ID_PUBKEY
  );
}

export function getAnggotaPDA(
  koperasiPubkey: PublicKey,
  anggotaPubkey: PublicKey
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from("anggota"),
      koperasiPubkey.toBuffer(),
      anggotaPubkey.toBuffer(),
    ],
    PROGRAM_ID_PUBKEY
  );
}