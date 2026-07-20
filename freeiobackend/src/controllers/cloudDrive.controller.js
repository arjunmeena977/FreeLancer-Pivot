import axios from 'axios';
import fs from 'fs';
import path from 'path';

export const CloudDriveController = {
  /**
   * Verify and return parsed metadata for a remote cloud drive link
   */
  async verifyLink(req, res) {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ success: false, message: 'URL is required' });
      }

      let provider = 'external';
      let downloadUrl = url;
      let name = 'Cloud File';

      if (url.includes('drive.google.com') || url.includes('docs.google.com')) {
        provider = 'google-drive';
        const fileIdMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (fileIdMatch) {
          const fileId = fileIdMatch[1];
          downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
          name = `Google_Drive_File_${fileId.substring(0, 6)}`;
        }
      } else if (url.includes('dropbox.com')) {
        provider = 'dropbox';
        downloadUrl = url.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '?dl=1');
        name = url.split('/').pop().split('?')[0] || 'Dropbox_File';
      } else if (url.includes('1drv.ms') || url.includes('onedrive.live.com')) {
        provider = 'onedrive';
        name = url.split('/').pop().split('?')[0] || 'OneDrive_File';
      }

      return res.status(200).json({
        success: true,
        data: {
          url,
          downloadUrl,
          provider,
          name: decodeURIComponent(name),
        },
      });
    } catch (error) {
      console.error('Cloud drive verifyLink error:', error);
      return res.status(500).json({ success: false, message: 'Failed to verify cloud link' });
    }
  },

  /**
   * Import remote file from Cloud Drive and save locally
   */
  async importRemoteFile(req, res) {
    try {
      const { downloadUrl, fileName } = req.body;
      if (!downloadUrl) {
        return res.status(400).json({ success: false, message: 'downloadUrl is required' });
      }

      const uploadsDir = path.resolve('uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const safeName = `${Date.now()}_${(fileName || 'imported_file').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const filePath = path.join(uploadsDir, safeName);

      const response = await axios({
        method: 'GET',
        url: downloadUrl,
        responseType: 'stream',
        timeout: 30000,
      });

      const writer = fs.createWriteStream(filePath);
      response.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });

      const stat = fs.statSync(filePath);

      return res.status(200).json({
        success: true,
        data: {
          filename: safeName,
          originalName: fileName || safeName,
          path: `/uploads/${safeName}`,
          size: stat.size,
        },
      });
    } catch (error) {
      console.error('Cloud drive importRemoteFile error:', error);
      return res.status(500).json({ success: false, message: 'Failed to import remote file' });
    }
  },
};
