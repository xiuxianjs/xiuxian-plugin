import { getAppConfig } from "./Config.js";
import { Client } from "minio";

// src/model/minio.ts
let minioClient = null;
const getMinioClient = () => {
	if (!minioClient) {
		const { endpoint, port, secure, access_key: accessKey, secret_key: secretKey } = getAppConfig().minio;
		if (!endpoint || !accessKey || !secretKey) return null;
		minioClient = new Client({
			endPoint: endpoint,
			port,
			useSSL: secure,
			accessKey,
			secretKey
		});
		return minioClient;
	}
	return minioClient;
};
const uploadFileToMinio = async (objectName, filePath) => {
	const client = getMinioClient();
	if (!client) return {
		success: false,
		message: "MinIO 配置不完整，无法上传文件"
	};
	const { bucket_name: bucketName } = getAppConfig().minio;
	try {
		if (!await client.bucketExists(bucketName)) await client.makeBucket(bucketName, "us-east-1");
		return {
			success: true,
			etag: await client.fPutObject(bucketName, objectName, filePath)
		};
	} catch (error) {
		return {
			success: false,
			message: error?.message ?? "文件上传失败"
		};
	}
};
const createMinioURL = (objectName) => {
	const { bucket_name: bucketName, endpoint, port, secure } = getAppConfig().minio;
	const protocol = secure ? "https" : "http";
	return `${protocol}://${endpoint}${protocol === "http" && port === 80 || protocol === "https" && port === 443 ? "" : `:${port}`}/${bucketName}/${objectName}`;
};

export { createMinioURL, getMinioClient, uploadFileToMinio };