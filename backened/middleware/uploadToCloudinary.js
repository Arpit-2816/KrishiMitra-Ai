import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY
})

const storage = multer.memoryStorage()

const upload = multer({
  storage,

  limits: {
    fileSize: 3 * 1024 * 1024 // 3MB
  },

  fileFilter: (req, file, cb) => {

    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'))
    }

    cb(null, true)
  }
})

export default function uploadToCloudinary(
  fieldName = 'photo'
) {

  return (req, res, next) => {

    const single = upload.single(fieldName)

    single(req, res, async (err) => {

      if (err) {
        console.error('Multer error:', err)
        return next(err)
      }

      // no file
      if (!req.file || !req.file.buffer) {
        return next()
      }

      try {

        console.log(
          '[Cloudinary] Upload started...'
        )

        const uploadPromise = new Promise(
          (resolve, reject) => {

            const stream =
              cloudinary.uploader.upload_stream(
                {
                  folder:
                    process.env.CLOUDINARY_FOLDER ||
                    'KrishiMitra-AI',

                  resource_type: 'image',

                  timeout: 120000,

                  quality: 'auto',

                  fetch_format: 'auto'
                },

                (error, result) => {

                  if (error) {
                    return reject(error)
                  }

                  resolve(result)
                }
              )

            stream.end(req.file.buffer)
          }
        )

        const result = await uploadPromise

        console.log(
          '[Cloudinary] Upload success:',
          result.secure_url
        )

        req.body.photo =
          result.secure_url || result.url

        req.body.photo_public_id =
          result.public_id

        next()

      } catch (uploadErr) {

        console.error(
          'Cloudinary upload failed:',
          uploadErr
        )

        return res.status(500).json({
          success: false,
          message: 'Image upload failed',
          error:
            process.env.NODE_ENV === 'development'
              ? uploadErr.message
              : undefined
        })
      }
    })
  }
}