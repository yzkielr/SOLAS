import {
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddress,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { BN } from "@coral-xyz/anchor";
import { getProgram, getKoperasiPDA, getVaultPDA, getAnggotaPDA } from "./program";
import { TOKEN_MINT } from "./constants";

const MINT_PUBKEY = new PublicKey(TOKEN_MINT);

// ─── 1. Initialize Koperasi ───
export async function initializeKoperasi(
  wallet: any,
  namaKoperasi: string
): Promise<string> {
  const program = getProgram(wallet);
  const pengurus = wallet.publicKey;

  const [koperasiPDA] = getKoperasiPDA(pengurus);
  const [vaultPDA]    = getVaultPDA(pengurus);

  const tx = await program.methods
    .initializeKoperasi(namaKoperasi)
    .accounts({
      koperasi:      koperasiPDA,
      vault:         vaultPDA,
      mint:          MINT_PUBKEY,
      pengurus:      pengurus,
      tokenProgram:  TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      rent:          SYSVAR_RENT_PUBKEY,
    })
    .rpc();

  return tx;
}

// ─── 2. Daftar Anggota ───
export async function daftarAnggota(
  wallet: any,
  koperasiPubkey: PublicKey
): Promise<string> {
  const program  = getProgram(wallet);
  const anggota  = wallet.publicKey;

  const [anggotaPDA] = getAnggotaPDA(koperasiPubkey, anggota);

  const tx = await program.methods
    .daftarAnggota()
    .accounts({
      koperasi:       koperasiPubkey,
      anggotaAccount: anggotaPDA,
      anggota:        anggota,
      systemProgram:  SystemProgram.programId,
    })
    .rpc();

  return tx;
}

// ─── 3. Deposit ───
export async function deposit(
  wallet: any,
  koperasiPubkey: PublicKey,
  pengurusPubkey: PublicKey,
  jumlah: number
): Promise<string> {
  const program = getProgram(wallet);
  const anggota = wallet.publicKey;

  const [koperasiPDA] = getKoperasiPDA(pengurusPubkey);
  const [vaultPDA]    = getVaultPDA(pengurusPubkey);
  const [anggotaPDA]  = getAnggotaPDA(koperasiPDA, anggota);

  // ATA anggota untuk token
  const ataAnggota = await getAssociatedTokenAddress(MINT_PUBKEY, anggota);

  const tx = await program.methods
    .deposit(new BN(jumlah))
    .accounts({
      koperasi:      koperasiPDA,
      anggotaAccount: anggotaPDA,
      vault:         vaultPDA,
      ataAnggota:    ataAnggota,
      mint:          MINT_PUBKEY,
      anggota:       anggota,
      tokenProgram:  TOKEN_PROGRAM_ID,
    })
    .rpc();

  return tx;
}

// ─── 4. Distribute Yield ───
export async function distributeYield(
  wallet: any,
  koperasiPubkey: PublicKey,
  anggotaWallet: PublicKey,
  totalYield: number
): Promise<string> {
  const program  = getProgram(wallet);
  const pengurus = wallet.publicKey;

  const [koperasiPDA] = getKoperasiPDA(pengurus);
  const [vaultPDA]    = getVaultPDA(pengurus);
  const [anggotaPDA]  = getAnggotaPDA(koperasiPDA, anggotaWallet);

  const ataAnggota = await getAssociatedTokenAddress(MINT_PUBKEY, anggotaWallet);

  const tx = await program.methods
    .distributeYield(new BN(totalYield))
    .accounts({
      koperasi:       koperasiPDA,
      anggotaAccount: anggotaPDA,
      vault:          vaultPDA,
      ataAnggota:     ataAnggota,
      mint:           MINT_PUBKEY,
      pengurus:       pengurus,
      tokenProgram:   TOKEN_PROGRAM_ID,
    })
    .rpc();

  return tx;
}

// ─── Fetch data koperasi dari on-chain ───
export async function fetchKoperasi(
  wallet: any,
  pengurusPubkey: PublicKey
) {
  const program = getProgram(wallet);
  const [koperasiPDA] = getKoperasiPDA(pengurusPubkey);

  try {
    const data = await (program.account as any).koperasiAccount.fetch(koperasiPDA);
    return data;
  } catch {
    return null;
  }
}

// ─── Fetch data anggota dari on-chain ───
export async function fetchAnggota(
  wallet: any,
  koperasiPubkey: PublicKey,
  anggotaPubkey: PublicKey
) {
  const program = getProgram(wallet);
  const [anggotaPDA] = getAnggotaPDA(koperasiPubkey, anggotaPubkey);

  try {
    const data = await (program.account as any).anggotaAccount.fetch(anggotaPDA);
    return data;
  } catch {
    return null;
  }
}