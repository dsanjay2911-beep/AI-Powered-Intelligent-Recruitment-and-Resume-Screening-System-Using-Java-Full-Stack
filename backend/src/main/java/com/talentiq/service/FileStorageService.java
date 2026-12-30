package com.talentiq.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024L * 1024L; // 10 MB
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "docx");

    private final Path storageRoot;

    public FileStorageService(@Value("${talentiq.storage.local-dir:./storage/resumes}") String storageDir) {
        this.storageRoot = Paths.get(storageDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageRoot);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize private local storage directory", ex);
        }
    }

    public record StoredFileInfo(String storedFileName, String contentType, long size, String checksum) {}

    public StoredFileInfo storeResume(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new IllegalArgumentException("File exceeds maximum allowed size of 10 MB");
        }

        String originalName = file.getOriginalFilename() == null ? "resume" : file.getOriginalFilename();
        String extension = extractExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("Only PDF and DOCX resume files are allowed");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read uploaded file", ex);
        }

        validateFileSignature(extension, bytes);

        String storedFileName = UUID.randomUUID() + "." + extension;
        Path target = resolveSafePath(storedFileName);
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to save uploaded file privately", ex);
        }

        String contentType = extension.equals("pdf")
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

        return new StoredFileInfo(storedFileName, contentType, bytes.length, sha256(bytes));
    }

    public StoredFileInfo storeSyntheticBytes(byte[] bytes, String extension) {
        String safeExt = extension.toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(safeExt)) {
            throw new IllegalArgumentException("Unsupported synthetic extension: " + extension);
        }
        String storedFileName = UUID.randomUUID() + "." + safeExt;
        Path target = resolveSafePath(storedFileName);
        try {
            Files.write(target, bytes);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to write synthetic resume file", ex);
        }
        String contentType = safeExt.equals("pdf")
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        return new StoredFileInfo(storedFileName, contentType, bytes.length, sha256(bytes));
    }

    public Resource loadAsResource(String storedFileName) {
        try {
            Path file = resolveSafePath(storedFileName);
            Resource resource = new UrlResource(file.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new IllegalArgumentException("Stored resume file not found");
            }
            return resource;
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read stored resume file", ex);
        }
    }

    public void deleteIfExists(String storedFileName) {
        try {
            Path file = resolveSafePath(storedFileName);
            Files.deleteIfExists(file);
        } catch (IOException ignored) {
        }
    }

    public boolean exists(String storedFileName) {
        if (storedFileName == null || storedFileName.isBlank()) return false;
        return Files.exists(resolveSafePath(storedFileName));
    }

    private Path resolveSafePath(String storedFileName) {
        Path resolved = storageRoot.resolve(storedFileName).normalize();
        if (!resolved.startsWith(storageRoot)) {
            throw new IllegalArgumentException("Invalid file path");
        }
        return resolved;
    }

    private void validateFileSignature(String extension, byte[] bytes) {
        if (bytes.length < 4) {
            throw new IllegalArgumentException("Uploaded file content is invalid or corrupted");
        }
        if ("pdf".equals(extension)) {
            // PDF magic bytes: %PDF
            boolean isPdf = bytes[0] == 0x25 && bytes[1] == 0x50 && bytes[2] == 0x44 && bytes[3] == 0x46;
            if (!isPdf) {
                throw new IllegalArgumentException("File content does not match a valid PDF signature");
            }
        } else if ("docx".equals(extension)) {
            // DOCX is a ZIP container: PK\x03\x04
            boolean isZip = bytes[0] == 0x50 && bytes[1] == 0x4B && bytes[2] == 0x03 && bytes[3] == 0x04;
            if (!isZip) {
                throw new IllegalArgumentException("File content does not match a valid DOCX signature");
            }
        }
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) return "";
        return filename.substring(idx + 1).toLowerCase();
    }

    private String sha256(byte[] bytes) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(bytes));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
